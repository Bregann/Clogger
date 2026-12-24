import { useCollectionItems } from '@/hooks/Collections/useCollectionItems'
import collectionItemListStyles from '@/styles/collectionItemListStyles'
import globalStyles from '@/styles/globalStyles'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useState } from 'react'
import { View, Text, ScrollView, Pressable } from 'react-native'
import { Button, Searchbar } from 'react-native-paper'

export default function CollectionItemListScreen (): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  const { data, isLoading, isError } = useCollectionItems(parseInt(id))

  const matchesFilter = (text: string): boolean => text.toLowerCase().includes(searchQuery.trim().toLowerCase())

  return (
    <ScrollView contentContainerStyle={globalStyles.scrollContainer} keyboardShouldPersistTaps={'always'}>
      {data !== undefined && !isLoading &&
        <>
          <Button mode="contained" style={collectionItemListStyles.editButton} onPress={() => { router.push({ pathname: '/(tabs)/Collections/EditCollection/[id]', params: { id } }) }}>Edit Collection</Button>
          <View>
            <Text style={globalStyles.headerText}>{data.collectionName}</Text>
            <Text style={globalStyles.subheaderText}>{data.collectionDescription}</Text>
            <Searchbar
              style={collectionItemListStyles.searchBar}
              placeholder="Filter items"
              onChangeText={(e) => { setSearchQuery(e) }}
              value={searchQuery}
              elevation={2}
              icon="magnify"
              clearIcon="close"
              role="searchbox"
            />
          </View>
          <View style={[globalStyles.rowContainer, { marginBottom: 20 }]}>
            <Button mode="contained" style={{ marginRight: 10 }} onPress={() => { router.push({ pathname: '/(tabs)/Collections/AddItem/[collectionId]', params: { collectionId: id } }) }}>Add Item</Button>
          </View>
          {(searchQuery === '' ? data.collectionItems : data.collectionItems.filter(x => matchesFilter(x.itemName) || matchesFilter(x.itemDescription)))
          .map((item) => {
            return (
              <Pressable
                key={item.id}
                style={globalStyles.collectionBox}
                onPress={() => { router.navigate({ pathname: '/Collections/CollectionItem/[id]', params: { id: item.id } }) }}>
                <View>
                  <Text style={globalStyles.collectionHeaderText}>{item.itemName}</Text>
                  <Text style={globalStyles.collectionItemText}>{item.itemDescription}</Text>
                </View>
              </Pressable>
            )
          })}
        </>

      }
      {isLoading && <Text>Loading items...</Text>}
      {isError && <Text>An error occurred while fetching items</Text>}
    </ScrollView>
  )
}
